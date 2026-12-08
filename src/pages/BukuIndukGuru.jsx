import React, { useState, useCallback } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import usePageLock from '@/components/utils/usePageLock';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Printer, Eye, Search, Users, Link as LinkIcon, Pencil, Save, X, Camera, Image as ImageIcon } from 'lucide-react';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { useRef } from 'react';
import UploadSizeHint from '@/components/ui/UploadSizeHint';
import BukuIndukGuruPrintView from '@/components/teacher/BukuIndukGuruPrintView';
import { format } from 'date-fns';
import { buildKopSuratHTML, KOP_CSS } from '@/components/utils/kopSuratHTML';
import { Link } from 'react-router-dom';
import useSchoolTerminology from '@/hooks/useSchoolTerminology';
import { getDirectImageUrl } from '@/lib/utils';

export default function BukuIndukGuru() {
  const { isViewOnly } = usePageLock('buku_induk_guru');
  const { teacherWord, bukuIndukGuru, dataTeacher } = useSchoolTerminology();
  const queryClient = useQueryClient();
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterAktif, setFilterAktif] = useState('aktif'); // 'aktif' | 'tidak_aktif' | 'all'
  const [filterJabatan, setFilterJabatan] = useState('all');
  const [selected, setSelected] = useState(null);
  const [printTeacher, setPrintTeacher] = useState(null);
  const [editTeacher, setEditTeacher] = useState(null);
  const [editData, setEditData] = useState({});
  const [saving, setSaving] = useState(false);
  const [uploadingPhotoId, setUploadingPhotoId] = useState(null);
  const printRef = useRef(null);

  const handlePhotoUpload = async (e, teacherId) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) return;
    setUploadingPhotoId(teacherId);
    try {
      const { file_url } = await base44.integrations.Core.UploadFile({ file });
      await base44.entities.Teacher.update(teacherId, { foto_url: file_url });
      await queryClient.invalidateQueries({ queryKey: ['teachers'] });
    } catch {}
    finally { setUploadingPhotoId(null); e.target.value = ''; }
  };

  const openEdit = (t) => {
    // Auto-fill mata_pelajaran dari Subject yang diampu guru ini jika belum diisi
    const mapelDiampu = subjects
      .filter(s => s.guru_pengampu_id === t.id)
      .map(s => s.nama_mapel)
      .join(', ');
    const mataPelajaran = t.mata_pelajaran || mapelDiampu || '';
    setEditTeacher(t);
    setEditData({ ...t, mata_pelajaran: mataPelajaran });
  };
  const closeEdit = () => { setEditTeacher(null); setEditData({}); };
  const handleChange = (k, v) => setEditData(prev => ({ ...prev, [k]: v }));
  const handleSave = async () => {
    setSaving(true);
    await base44.entities.Teacher.update(editTeacher.id, editData);
    await queryClient.invalidateQueries({ queryKey: ['teachers'] });
    setSaving(false);
    closeEdit();
  };

  const handlePrint = (teacher) => {
    // Auto-fill mata_pelajaran dari Subject jika belum ada di data guru
    const mapelDiampu = subjects
      .filter(s => s.guru_pengampu_id === teacher.id)
      .map(s => s.nama_mapel)
      .join(', ');
    const enriched = { ...teacher, mata_pelajaran: teacher.mata_pelajaran || mapelDiampu || '' };
    setPrintTeacher(enriched);
    setTimeout(() => {
      if (!printRef.current) return;
      const w = window.open('', '_blank');
      w.document.write(`<!DOCTYPE html><html><head><title>Buku Induk - ${teacher.nama}</title><style>@page{size:A4;margin:0}body{margin:0}img{max-width:100%}</style></head><body>${printRef.current.innerHTML}</body></html>`);
      w.document.close();
      const tryPrint = () => {
        const imgs = w.document.querySelectorAll('img');
        const pending = Array.from(imgs).filter(img => !img.complete);
        if (pending.length === 0) { w.print(); return; }
        let loaded = 0;
        pending.forEach(img => {
          const done = () => { loaded++; if (loaded >= pending.length) w.print(); };
          img.addEventListener('load', done);
          img.addEventListener('error', done);
        });
      };
      w.onload = tryPrint;
      // Fallback jika onload tidak terpicu
      setTimeout(() => { try { tryPrint(); } catch {} }, 800);
    }, 300);
  };

  const { data: teachers = [], isLoading } = useQuery({ queryKey: ['teachers'], queryFn: () => base44.entities.Teacher.list() });
  const { data: school } = useQuery({ queryKey: ['schoolProfile'], queryFn: async () => { const r = await base44.entities.SchoolProfile.list(); return r[0] || {}; } });
  const { data: subjects = [] } = useQuery({ queryKey: ['subjects'], queryFn: () => base44.entities.Subject.list() });

  const STATUS_LIST = ['PNS', 'PPPK', 'GTY/PTY', 'GTT/PTT', 'Honorer'];
  const JABATAN_LIST = ['Kepala Sekolah', 'Guru', 'Tenaga Kependidikan'];
  const statusColor = { 'PNS': 'bg-blue-100 text-blue-700', 'PPPK': 'bg-purple-100 text-purple-700', 'GTY/PTY': 'bg-green-100 text-green-700', 'GTT/PTT': 'bg-yellow-100 text-yellow-700', 'Honorer': 'bg-orange-100 text-orange-700' };

  const filtered = teachers.filter(t => {
    const mSearch = !search || t.nama?.toLowerCase().includes(search.toLowerCase()) || (t.nip||'').includes(search) || (t.nik||'').includes(search);
    const mStatus = filterStatus === 'all' || t.status_kepegawaian === filterStatus;
    const mJabatan = filterJabatan === 'all' || t.jabatan === filterJabatan;
    const isActive = t.status_aktif !== false;
    const mAktif = filterAktif === 'all' || (filterAktif === 'aktif' && isActive) || (filterAktif === 'tidak_aktif' && !isActive);
    return mSearch && mStatus && mJabatan && mAktif;
  }).sort((a, b) => a.nama?.localeCompare(b.nama));

  const statsCounts = STATUS_LIST.reduce((acc, s) => { acc[s] = teachers.filter(t => t.status_kepegawaian === s).length; return acc; }, {});

  const print = () => {
    const rows = filtered.map((t, i) => `<tr>
      <td>${i+1}</td><td>${t.nama||'-'}</td><td>${t.nip||'-'}</td><td>${t.nik||'-'}</td><td>${t.nuptk||'-'}</td>
      <td>${t.jenis_kelamin==='Laki-laki'?'L':'P'}</td>
      <td>${t.tempat_lahir||'-'}</td><td>${t.tanggal_lahir ? format(new Date(t.tanggal_lahir),'dd/MM/yyyy') : '-'}</td>
      <td>${t.status_kepegawaian||'-'}</td><td>${t.golongan||'-'}</td><td>${t.jabatan||'-'}</td>
      <td>${t.email||'-'}</td><td>${t.nomor_hp||'-'}</td>
    </tr>`).join('');
    const w = window.open('', '_blank');
    w.document.write(`<html><head><title>Buku Induk ${teacherWord}</title><style>${KOP_CSS}</style></head><body>
    ${buildKopSuratHTML(school)}
    <h2>BUKU INDUK ${teacherWord.toUpperCase()} DAN TENAGA KEPENDIDIKAN</h2>
    <p class="sub">Jumlah: ${filtered.length} orang | Dicetak: ${format(new Date(),'dd MMMM yyyy')}</p>
    <table><thead><tr><th>No</th><th>Nama</th><th>NIP</th><th>NIK</th><th>NUPTK</th><th>L/P</th><th>Tempat Lahir</th><th>Tgl Lahir</th><th>Status</th><th>Gol</th><th>Jabatan</th><th>Email</th><th>HP</th></tr></thead>
    <tbody>${rows}</tbody></table>
    </body></html>`);
    w.document.close(); w.print();
  };

  return (
    <div className="space-y-4">
      {/* Hidden print container */}
      <div style={{ position: 'absolute', left: '-9999px', top: 0 }} ref={printRef}>
        {printTeacher && <BukuIndukGuruPrintView teacher={printTeacher} schoolProfile={school} />}
      </div>
      <div className="flex items-center justify-between">
        <div><h1 className="text-2xl font-bold text-gray-800">{bukuIndukGuru}</h1><p className="text-gray-500 text-sm">{filtered.length} dari {teachers.length} {teacherWord.toLowerCase()}/tenaga kependidikan</p></div>
        <div className="flex gap-2">
          <Link to="/Teachers"><Button variant="outline"><LinkIcon className="w-4 h-4 mr-2" />Kelola {dataTeacher}</Button></Link>
          <Button variant="outline" onClick={print}><Printer className="w-4 h-4 mr-2" />Cetak</Button>
        </div>
      </div>

      {/* Stats per status */}
      <div className="grid grid-cols-5 gap-2">
        {STATUS_LIST.map(s => (
          <Card key={s} className={`cursor-pointer transition-all ${filterStatus===s?'ring-2 ring-blue-500':''} bg-gray-50`} onClick={() => setFilterStatus(filterStatus===s?'all':s)}>
            <CardContent className="p-3 text-center"><p className="text-xs text-gray-500">{s}</p><p className="text-xl font-bold text-gray-700">{statsCounts[s]||0}</p></CardContent>
          </Card>
        ))}
      </div>

      {/* Filters */}
      <div className="flex gap-3 flex-wrap">
        <div className="relative flex-1 min-w-48">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <Input className="pl-9" placeholder="Cari nama, NIP, NIK..." value={search} onChange={e=>setSearch(e.target.value)} />
        </div>
        <Select value={filterStatus} onValueChange={setFilterStatus}>
          <SelectTrigger className="w-36"><SelectValue placeholder="Status Kepeg." /></SelectTrigger>
          <SelectContent><SelectItem value="all">Semua Status</SelectItem>{STATUS_LIST.map(s=><SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent>
        </Select>
        <Select value={filterAktif} onValueChange={setFilterAktif}>
          <SelectTrigger className="w-40"><SelectValue placeholder="Status Aktif" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="aktif">Aktif</SelectItem>
            <SelectItem value="tidak_aktif">Tidak Aktif</SelectItem>
            <SelectItem value="all">Semua</SelectItem>
          </SelectContent>
        </Select>
        <Select value={filterJabatan} onValueChange={setFilterJabatan}>
          <SelectTrigger className="w-40"><SelectValue placeholder="Jabatan" /></SelectTrigger>
          <SelectContent><SelectItem value="all">Semua Jabatan</SelectItem>{JABATAN_LIST.map(j=><SelectItem key={j} value={j}>{j}</SelectItem>)}</SelectContent>
        </Select>
      </div>

      <UploadSizeHint guide="teacher_photo" className="mb-2" />

      <Card><CardContent className="p-0 overflow-x-auto">
        <Table>
          <TableHeader><TableRow className="bg-gray-50">
            <TableHead className="w-10">No</TableHead><TableHead className="w-28">Foto</TableHead><TableHead>Nama Lengkap</TableHead><TableHead>NIP</TableHead><TableHead>NIK</TableHead><TableHead>L/P</TableHead><TableHead>Tgl Lahir</TableHead><TableHead>Status</TableHead><TableHead>Gol</TableHead><TableHead>Jabatan</TableHead><TableHead>HP</TableHead><TableHead className="w-28">Aksi</TableHead>
          </TableRow></TableHeader>
          <TableBody>
            {isLoading ? <TableRow><TableCell colSpan={12} className="text-center py-10">Loading...</TableCell></TableRow>
            : filtered.length === 0 ? <TableRow><TableCell colSpan={12} className="text-center py-12"><Users className="w-10 h-10 text-gray-300 mx-auto mb-2" /><p className="text-gray-400">Tidak ada data {teacherWord.toLowerCase()}</p></TableCell></TableRow>
            : filtered.map((t, i) => (
              <TableRow key={t.id} className="hover:bg-gray-50">
                <TableCell className="text-center text-sm text-gray-500">{i+1}</TableCell>
                 <TableCell>
                   <div className="flex items-center gap-2">
                     <div className="w-9 h-9 rounded-full overflow-hidden bg-gray-100 flex-shrink-0 flex items-center justify-center border">
                       {t.foto_url ? <img src={getDirectImageUrl(t.foto_url)} alt={t.nama} className="w-full h-full object-cover" /> : <ImageIcon className="w-4 h-4 text-gray-400" />}
                     </div>
                     {!isViewOnly && (
                       <label className="cursor-pointer">
                         <input type="file" accept="image/*" className="hidden" disabled={uploadingPhotoId === t.id} onChange={(e) => handlePhotoUpload(e, t.id)} />
                         <span className={`inline-flex items-center gap-1 text-xs px-2 py-1 rounded border border-gray-300 hover:bg-gray-50 transition-colors ${uploadingPhotoId === t.id ? 'opacity-50' : ''}`}>
                           <Camera className="w-3 h-3" />{uploadingPhotoId === t.id ? '...' : 'Upload'}
                         </span>
                       </label>
                     )}
                   </div>
                 </TableCell>
                 <TableCell>
                   <div><p className="font-medium text-sm">{t.nama}</p><p className="text-xs text-gray-500">{t.tugas_tambahan && t.tugas_tambahan !== 'Tidak Ada' ? t.tugas_tambahan : ''}</p></div>
                 </TableCell>
                <TableCell className="text-xs">{t.nip||'-'}</TableCell>
                <TableCell className="text-xs">{t.nik||'-'}</TableCell>
                <TableCell className="text-sm text-center">{t.jenis_kelamin==='Laki-laki'?'L':'P'}</TableCell>
                <TableCell className="text-xs">{t.tanggal_lahir ? format(new Date(t.tanggal_lahir),'dd/MM/yy') : '-'}</TableCell>
                <TableCell><Badge className={statusColor[t.status_kepegawaian]||'bg-gray-100 text-gray-600'}>{t.status_kepegawaian||'-'}</Badge></TableCell>
                <TableCell className="text-sm">{t.golongan||'-'}</TableCell>
                <TableCell className="text-sm">{t.jabatan||'-'}</TableCell>
                <TableCell className="text-xs">{t.nomor_hp||'-'}</TableCell>
                <TableCell>
                  <div className="flex gap-1">
                    <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => setSelected(t)}><Eye className="w-4 h-4 text-blue-600" /></Button>
                    {!isViewOnly && <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => openEdit(t)}><Pencil className="w-4 h-4 text-amber-600" /></Button>}
                    <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => handlePrint(t)}><Printer className="w-4 h-4 text-green-600" /></Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent></Card>

      {/* Edit Modal */}
      <Dialog open={!!editTeacher} onOpenChange={closeEdit}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader><DialogTitle>Edit Identitas Buku Induk — {editTeacher?.nama}</DialogTitle></DialogHeader>
          {editTeacher && (
            <div className="space-y-4">
              <p className="text-xs text-gray-500">Data ini digunakan untuk mencetak Buku Induk {teacherWord}.</p>

              <div className="grid grid-cols-2 gap-3">
                <div className="col-span-2"><Label>Nama Lengkap</Label><Input value={editData.nama||''} onChange={e=>handleChange('nama',e.target.value)} /></div>
                <div><Label>NIP</Label><Input value={editData.nip||''} onChange={e=>handleChange('nip',e.target.value)} /></div>
                <div><Label>NIK</Label><Input value={editData.nik||''} onChange={e=>handleChange('nik',e.target.value)} /></div>
                <div><Label>NUPTK</Label><Input value={editData.nuptk||''} onChange={e=>handleChange('nuptk',e.target.value)} /></div>
                <div><Label>Jenis Kelamin</Label>
                  <Select value={editData.jenis_kelamin||''} onValueChange={v=>handleChange('jenis_kelamin',v)}>
                    <SelectTrigger><SelectValue placeholder="Pilih" /></SelectTrigger>
                    <SelectContent><SelectItem value="Laki-laki">Laki-laki</SelectItem><SelectItem value="Perempuan">Perempuan</SelectItem></SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>Foto Profil</Label>
                  <div className="flex items-center gap-2 mt-1">
                    {editData.foto_url && <img src={getDirectImageUrl(editData.foto_url)} alt="" className="w-10 h-10 rounded-full object-cover border" />}
                    {!isViewOnly && (
                      <label className="cursor-pointer flex-1">
                        <input type="file" accept="image/*" className="hidden" onChange={async (e) => {
                          const file = e.target.files?.[0];
                          if (!file) return;
                          const { file_url } = await base44.integrations.Core.UploadFile({ file });
                          handleChange('foto_url', file_url);
                        }} />
                        <span className="inline-flex items-center gap-1 text-xs px-3 py-2 rounded border border-gray-300 hover:bg-gray-50 cursor-pointer w-full">
                          <Camera className="w-3 h-3" />{editData.foto_url ? 'Ganti Foto' : 'Upload Foto'}
                        </span>
                      </label>
                    )}
                  </div>
                </div>
              </div>

              <p className="font-semibold text-sm text-gray-700 border-b pb-1">A. Data Pribadi</p>
              <div className="grid grid-cols-2 gap-3">
                <div><Label>Tempat Lahir</Label><Input value={editData.tempat_lahir||''} onChange={e=>handleChange('tempat_lahir',e.target.value)} /></div>
                <div><Label>Tanggal Lahir</Label><Input type="date" value={editData.tanggal_lahir||''} onChange={e=>handleChange('tanggal_lahir',e.target.value)} /></div>
                <div><Label>Agama</Label><Input value={editData.agama||''} onChange={e=>handleChange('agama',e.target.value)} /></div>
                <div><Label>No. HP</Label><Input value={editData.nomor_hp||''} onChange={e=>handleChange('nomor_hp',e.target.value)} /></div>
                <div className="col-span-2"><Label>Alamat Rumah</Label><Input value={editData.alamat||''} onChange={e=>handleChange('alamat',e.target.value)} /></div>
                <div className="col-span-2"><Label>Email</Label><Input value={editData.email||''} onChange={e=>handleChange('email',e.target.value)} /></div>
                <div><Label>Pendidikan Terakhir</Label><Input value={editData.pendidikan_terakhir||''} onChange={e=>handleChange('pendidikan_terakhir',e.target.value)} placeholder="S1, S2, ..." /></div>
                <div><Label>Jurusan / Prodi</Label><Input value={editData.jurusan||''} onChange={e=>handleChange('jurusan',e.target.value)} /></div>
                <div><Label>Universitas / Institusi</Label><Input value={editData.universitas||''} onChange={e=>handleChange('universitas',e.target.value)} /></div>
                <div><Label>Tahun Lulus</Label><Input value={editData.tahun_lulus_pendidikan||''} onChange={e=>handleChange('tahun_lulus_pendidikan',e.target.value)} /></div>
              </div>

              <p className="font-semibold text-sm text-gray-700 border-b pb-1">B. Data Kepegawaian</p>
              <div className="grid grid-cols-2 gap-3">
                <div><Label>Status Kepegawaian</Label>
                  <Select value={editData.status_kepegawaian||''} onValueChange={v=>handleChange('status_kepegawaian',v)}>
                    <SelectTrigger><SelectValue placeholder="Pilih" /></SelectTrigger>
                    <SelectContent>{['PNS','PPPK','GTY/PTY','GTT/PTT','Honorer'].map(s=><SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent>
                  </Select>
                </div>
                <div><Label>Pangkat / Golongan</Label><Input value={editData.golongan||''} onChange={e=>handleChange('golongan',e.target.value)} /></div>
                <div><Label>Jabatan</Label>
                  <Select value={editData.jabatan||''} onValueChange={v=>handleChange('jabatan',v)}>
                    <SelectTrigger><SelectValue placeholder="Pilih" /></SelectTrigger>
                    <SelectContent>{['Kepala Sekolah','Guru','Tenaga Kependidikan'].map(j=><SelectItem key={j} value={j}>{j}</SelectItem>)}</SelectContent>
                  </Select>
                </div>
                <div><Label>Tugas Tambahan</Label><Input value={editData.tugas_tambahan||''} onChange={e=>handleChange('tugas_tambahan',e.target.value)} placeholder="Wali Kelas, dll" /></div>
                <div><Label>Mata Pelajaran / Bidang</Label><Input value={editData.mata_pelajaran||''} onChange={e=>handleChange('mata_pelajaran',e.target.value)} /></div>
                <div><Label>TMT Jabatan</Label><Input value={editData.tmt_jabatan||''} onChange={e=>handleChange('tmt_jabatan',e.target.value)} placeholder="01/01/2020" /></div>
                <div><Label>Masa Kerja (tahun)</Label><Input value={editData.masa_kerja||''} onChange={e=>handleChange('masa_kerja',e.target.value)} /></div>
                <div><Label>Sertifikasi</Label>
                  <Select value={editData.sertifikasi||''} onValueChange={v=>handleChange('sertifikasi',v)}>
                    <SelectTrigger><SelectValue placeholder="Pilih" /></SelectTrigger>
                    <SelectContent><SelectItem value="Sudah">Sudah</SelectItem><SelectItem value="Belum">Belum</SelectItem></SelectContent>
                  </Select>
                </div>
                <div><Label>No. Sertifikat Pendidik</Label><Input value={editData.no_sertifikat||''} onChange={e=>handleChange('no_sertifikat',e.target.value)} /></div>
              </div>

              <p className="font-semibold text-sm text-gray-700 border-b pb-1">C. Riwayat Penugasan</p>
              {(() => {
                let rows = [];
                try { rows = JSON.parse(editData.riwayat_penugasan || '[]'); } catch { rows = []; }
                if (!Array.isArray(rows)) rows = [];
                const updateRows = (newRows) => handleChange('riwayat_penugasan', JSON.stringify(newRows));
                return (
                  <div className="space-y-2">
                    <div className="grid grid-cols-12 gap-1 text-xs font-semibold text-gray-500 px-1">
                      <span className="col-span-2">Tahun Ajaran</span>
                      <span className="col-span-4">Satuan Pendidikan</span>
                      <span className="col-span-3">Jabatan</span>
                      <span className="col-span-2">Keterangan</span>
                    </div>
                    {rows.map((row, idx) => (
                      <div key={idx} className="grid grid-cols-12 gap-1 items-center">
                        <Input className="col-span-2 text-xs h-8" placeholder="2023/2024" value={row.tahun_ajaran||''} onChange={e => { const r=[...rows]; r[idx]={...r[idx],tahun_ajaran:e.target.value}; updateRows(r); }} />
                        <Input className="col-span-4 text-xs h-8" placeholder="Nama Sekolah" value={row.satuan_pendidikan||''} onChange={e => { const r=[...rows]; r[idx]={...r[idx],satuan_pendidikan:e.target.value}; updateRows(r); }} />
                        <Input className="col-span-3 text-xs h-8" placeholder="Guru / Wali Kelas" value={row.jabatan||''} onChange={e => { const r=[...rows]; r[idx]={...r[idx],jabatan:e.target.value}; updateRows(r); }} />
                        <Input className="col-span-2 text-xs h-8" placeholder="Ket." value={row.keterangan||''} onChange={e => { const r=[...rows]; r[idx]={...r[idx],keterangan:e.target.value}; updateRows(r); }} />
                        <Button variant="ghost" size="icon" className="col-span-1 h-8 w-8 text-red-500" onClick={() => updateRows(rows.filter((_,i)=>i!==idx))}><X className="w-3 h-3" /></Button>
                      </div>
                    ))}
                    <Button variant="outline" size="sm" onClick={() => updateRows([...rows, { tahun_ajaran:'', satuan_pendidikan:'', jabatan:'', keterangan:'' }])}>+ Tambah Baris</Button>
                  </div>
                );
              })()}

              <p className="font-semibold text-sm text-gray-700 border-b pb-1">D. Keterangan Lain</p>
              <div className="grid grid-cols-1 gap-3">
                <div><Label>Penghargaan / Prestasi</Label><Textarea value={editData.penghargaan||''} onChange={e=>handleChange('penghargaan',e.target.value)} rows={2} /></div>
                <div><Label>Catatan Khusus</Label><Textarea value={editData.catatan||''} onChange={e=>handleChange('catatan',e.target.value)} rows={2} /></div>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={closeEdit}><X className="w-4 h-4 mr-1" />Batal</Button>
            <Button onClick={handleSave} disabled={saving}><Save className="w-4 h-4 mr-1" />{saving ? 'Menyimpan...' : 'Simpan'}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Detail Modal */}
      <Dialog open={!!selected} onOpenChange={() => setSelected(null)}>
        <DialogContent className="max-w-md">
          <DialogHeader><DialogTitle>Detail {teacherWord}</DialogTitle></DialogHeader>
          {selected && <div className="space-y-3">
            <div className="flex items-center gap-4">
              {selected.foto_url ? <img src={getDirectImageUrl(selected.foto_url)} className="w-16 h-16 rounded-full object-cover" /> : <div className="w-16 h-16 rounded-full bg-blue-100 flex items-center justify-center text-blue-700 font-bold text-2xl">{selected.nama?.charAt(0)}</div>}
              <div><h3 className="font-bold text-lg">{selected.nama}</h3><Badge className={statusColor[selected.status_kepegawaian]||''}>{selected.status_kepegawaian||'-'}</Badge></div>
            </div>
            <div className="grid grid-cols-1 gap-1.5 text-sm bg-gray-50 rounded-lg p-3">
              {[
                ['NIP', selected.nip], ['NIK', selected.nik], ['NUPTK', selected.nuptk],
                ['Jenis Kelamin', selected.jenis_kelamin], ['Tempat Lahir', selected.tempat_lahir],
                ['Tanggal Lahir', selected.tanggal_lahir ? format(new Date(selected.tanggal_lahir),'dd MMMM yyyy') : null],
                ['Pangkat/Golongan', selected.golongan], ['Jabatan', selected.jabatan],
                ['Tugas Tambahan', selected.tugas_tambahan !== 'Tidak Ada' ? selected.tugas_tambahan : null],
                ['Email', selected.email], ['No. HP', selected.nomor_hp],
              ].filter(([,v]) => v).map(([k,v]) => (
                <div key={k} className="flex gap-2"><span className="w-36 text-gray-500 shrink-0">{k}</span><span className="font-medium">: {v}</span></div>
              ))}
            </div>
          </div>}
          <DialogFooter>
            {!isViewOnly && <Button variant="outline" onClick={() => { setSelected(null); openEdit(selected); }}><Pencil className="w-4 h-4 mr-1" />Edit</Button>}
            <Button variant="outline" onClick={() => { if(selected) handlePrint(selected); }}>Cetak Buku Induk</Button>
            <Button onClick={() => setSelected(null)}>Tutup</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}