import React, { useState, useMemo } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { base44 } from '@/api/base44Client';
import usePageLock from '@/components/utils/usePageLock';
import useCRUDWithProgress from '@/components/utils/useCRUDWithProgress';
import PageHeader from '@/components/ui/PageHeader';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { Plus, Trash, Printer } from 'lucide-react';
import LoadingOverlay from '@/components/ui/LoadingOverlay';
import { useTeacherIdentity } from '@/hooks/useTeacherIdentity';
import useSchoolTerminology from '@/hooks/useSchoolTerminology';
import ExamScheduleTable from '@/components/examSchedule/ExamScheduleTable';
import ExamScheduleFormDialog from '@/components/examSchedule/ExamScheduleFormDialog';
import { formatRange, getJamRows, getSesiNumber, mapelLinesForJam } from '@/lib/examScheduleUtils';

export default function ExamSchedule() {
  const navigate = useNavigate();
  const { canCreate, canEdit, canDelete } = usePageLock('exam_schedule');
  const { isAdmin } = useTeacherIdentity();
  const { classWord } = useSchoolTerminology();
  const { loadingState, isProcessing, createWithProgress, updateWithProgress, deleteWithProgress, bulkDeleteWithProgress } = useCRUDWithProgress();
  const queryClient = useQueryClient();

  const [filterNamaUjian, setFilterNamaUjian] = useState('');
  const [filterKelas, setFilterKelas] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [selectedItem, setSelectedItem] = useState(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [clearAllDialogOpen, setClearAllDialogOpen] = useState(false);

  const { data: schedules = [] } = useQuery({
    queryKey: ['examSchedules'],
    queryFn: () => base44.entities.ExamSchedule.list(),
  });

  const { data: schoolProfile } = useQuery({
    queryKey: ['schoolProfile'],
    queryFn: async () => { const p = await base44.entities.SchoolProfile.list(); return p[0] || null; },
  });

  const { data: subjects = [] } = useQuery({
    queryKey: ['subjects'],
    queryFn: () => base44.entities.Subject.list(),
  });

  const { data: examNames = [] } = useQuery({
    queryKey: ['examNames'],
    queryFn: () => base44.entities.ExamName.list(),
  });

  const { data: classes = [] } = useQuery({
    queryKey: ['classes'],
    queryFn: () => base44.entities.Class.list(),
  });

  const { data: teachers = [] } = useQuery({
    queryKey: ['teachers'],
    queryFn: () => base44.entities.Teacher.list(),
  });

  const filteredSchedules = useMemo(() => {
    let list = schedules;
    if (filterNamaUjian) list = list.filter((s) => s.nama_ujian === filterNamaUjian);
    if (filterKelas) list = list.filter((s) => (s.kelas_ids || []).includes(filterKelas));
    return [...list].sort((a, b) => {
      const da = a.tanggal || '';
      const db = b.tanggal || '';
      if (da !== db) {
        if (!da) return 1;
        if (!db) return -1;
        return da.localeCompare(db);
      }
      const sa = getSesiNumber(a);
      const sb = getSesiNumber(b);
      if (sa !== sb) return sa - sb;
      const ra = a.ruangan || '';
      const rb = b.ruangan || '';
      if (ra !== rb) return ra.localeCompare(rb);
      return (getJamRows(a)[0]?.mulai || '').localeCompare(getJamRows(b)[0]?.mulai || '');
    });
  }, [schedules, filterNamaUjian, filterKelas]);

  const allItems = filteredSchedules;
  const selectedClassName = classes.find((c) => c.id === filterKelas)?.nama_kelas || '';

  const openAdd = () => { setEditingItem(null); setIsOpen(true); };
  const openEdit = (item) => { setEditingItem(item); setIsOpen(true); };
  const closeForm = () => { setIsOpen(false); setEditingItem(null); };

  const handleSave = async (payload) => {
    if (editingItem) {
      await updateWithProgress(editingItem.id, payload, (id, data) => base44.entities.ExamSchedule.update(id, data), {
        title: 'Memperbarui Jadwal Ujian',
        successMessage: 'Jadwal ujian berhasil diperbarui',
        onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['examSchedules'] }); closeForm(); },
      });
    } else {
      await createWithProgress(payload, (data) => base44.entities.ExamSchedule.create(data), {
        title: 'Menambah Jadwal Ujian',
        successMessage: 'Jadwal ujian berhasil ditambahkan',
        onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['examSchedules'] }); closeForm(); },
      });
    }
  };

  const handleDelete = (item) => { setSelectedItem(item); setDeleteDialogOpen(true); };

  const handleDeleteConfirm = async () => {
    setDeleteDialogOpen(false);
    await deleteWithProgress(selectedItem.id, (id) => base44.entities.ExamSchedule.delete(id), {
      title: 'Menghapus Jadwal Ujian',
      successMessage: 'Jadwal ujian berhasil dihapus',
      onSuccess: () => queryClient.invalidateQueries({ queryKey: ['examSchedules'] }),
    });
  };

  const handleClearAll = async () => {
    setClearAllDialogOpen(false);
    await bulkDeleteWithProgress(schedules, (item) => base44.entities.ExamSchedule.delete(item.id), {
      title: 'Menghapus Semua Jadwal Ujian',
      successMessage: 'Semua jadwal ujian berhasil dihapus',
      onSuccess: () => queryClient.invalidateQueries({ queryKey: ['examSchedules'] }),
    });
  };

  const printToPDF = () => {
    const printWindow = window.open('', '_blank');
    const school = schoolProfile || {};
    const logoKiriHtml = school.logo_url ? `<img src="${school.logo_url}" style="width:70px;height:70px;object-fit:contain;" />` : '';
    const logoKananHtml = school.logo_kanan_url ? `<img src="${school.logo_kanan_url}" style="width:70px;height:70px;object-fit:contain;" />` : '';
    const namaUjian = filterNamaUjian || allItems[0]?.nama_ujian || 'JADWAL UJIAN SEKOLAH';
    const tahunAjaran = school.tahun_ajaran ? `TAHUN PELAJARAN ${school.tahun_ajaran}` : '';

    let tbodyHtml = '';
    allItems.forEach((item, index) => {
      const jamRows = getJamRows(item);
      const span = jamRows.length;
      const tanggalStr = item.tanggal ? new Date(item.tanggal).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }) : '';
      const hariTanggal = `<b>${item.hari || ''}</b>${tanggalStr ? '<br/><span style="font-weight:normal;font-size:10px">' + tanggalStr + '</span>' : ''}`;
      const sesi = getSesiNumber(item);
      const statusLabel = item.status || 'Terjadwal';

      jamRows.forEach((jam, i) => {
        const mapelLines = mapelLinesForJam(jam, classes, filterKelas ? [filterKelas] : []);
        const mapelHtml = mapelLines.length
          ? mapelLines.map((l) => (l.kelas ? `<b>${l.kelas}</b>: ${l.mapel}` : l.mapel)).join('<br/>')
          : '-';
        tbodyHtml += `<tr>
          ${i === 0 ? `<td rowspan="${span}" style="text-align:center;vertical-align:middle;font-weight:bold">${index + 1}</td>` : ''}
          ${i === 0 ? `<td rowspan="${span}" style="text-align:center;vertical-align:middle">${hariTanggal}</td>` : ''}
          ${i === 0 ? `<td rowspan="${span}" style="text-align:center;vertical-align:middle;font-weight:bold">${sesi}</td>` : ''}
          <td style="text-align:center;vertical-align:middle">${jam.ruangan || item.ruangan || '-'}</td>
          <td style="text-align:center;font-weight:bold">${jam.label}</td>
          <td style="text-align:center">${formatRange(jam.mulai, jam.selesai)}</td>
          <td style="text-align:left" class="mapel">${mapelHtml}</td>
          <td style="text-align:center;vertical-align:middle">${(jam.pengawas || item.pengawas || '-').replace(/\n/g, '<br/>')}</td>
          ${i === 0 ? `<td rowspan="${span}" style="text-align:center;vertical-align:middle">${statusLabel}</td>` : ''}
        </tr>`;
      });
    });

    const html = `<!DOCTYPE html>
<html><head><title>Jadwal Ujian</title>
<style>
  @page { margin: 12mm 15mm; }
  html, body { width: 100%; height: 100%; margin: 0; padding: 0; }
  body { font-family: Arial, sans-serif; font-size: 10px; }
  .kop { display:flex; align-items:center; gap:10px; padding-bottom:8px; border-bottom:4px double #4a0070; margin-bottom:5px; }
  .kop-logo { flex-shrink:0; width:70px; }
  .kop img { width:70px; height:70px; object-fit:contain; }
  .kop-info { flex:1; text-align:center; }
  .kop-info .naungan { font-size:11px; font-weight:bold; color:#4a0070; margin:0 0 2px; }
  .kop-info .sn { font-size:15px; font-weight:bold; color:#4a0070; text-transform:uppercase; margin:0 0 2px; }
  .kop-info .addr { font-size:10px; color:#444; margin:2px 0; }
  .doc-title { text-align:center; margin:8px 0 5px; }
  .doc-title h2 { margin:0; font-size:12px; font-weight:bold; text-decoration:underline; text-transform:uppercase; }
  .doc-title h3 { margin:2px 0 0; font-size:11px; font-weight:bold; }
  table { width:100%; border-collapse:collapse; margin-top:6px; font-size:10px; table-layout:auto; }
  th { background-color:#4a0070; color:white; padding:5px 6px; border:1px solid #7c3aed; text-align:center; white-space:nowrap; }
  td { border:1px solid #aaa; padding:4px 6px; word-break:break-word; }
  td.mapel { min-width:120px; }
  tr:nth-child(even) { background:#f9f0ff; }
  .footer { margin-top:10px; font-size:8px; color:#666; text-align:right; }
  .sig { margin-top:20px; display:flex; justify-content:flex-end; font-size:10px; }
  .sig-box { text-align:center; width:180px; }
  @media print { body { print-color-adjust:exact; -webkit-print-color-adjust:exact; } }
</style></head><body>
<div id="content">
<div class="kop">
  <div class="kop-logo">${logoKiriHtml}</div>
  <div class="kop-info">
    ${school.naungan ? `<div class="naungan">${school.naungan}</div>` : ''}
    <div class="sn">${school.nama_sekolah || ''}</div>
    ${school.jalan ? `<div class="addr">${school.jalan}${school.kode_pos ? ', Kode Pos ' + school.kode_pos : ''}</div>` : ''}
    ${(school.kelurahan || school.kecamatan || school.kabupaten || school.provinsi) ? `<div class="addr">${[school.kelurahan, school.kecamatan, school.kabupaten, school.provinsi].filter(Boolean).join(', ')}</div>` : ''}
    ${(school.kontak || school.email) ? `<div class="addr">${[school.kontak ? 'Telp: ' + school.kontak : '', school.email ? 'Email: ' + school.email : ''].filter(Boolean).join(' | ')}</div>` : ''}
  </div>
  ${logoKananHtml ? `<div class="kop-logo">${logoKananHtml}</div>` : ''}
</div>
<div class="doc-title">
  <h2>${namaUjian}</h2>
  ${tahunAjaran ? `<h3>${tahunAjaran}</h3>` : ''}
  ${selectedClassName ? `<h3>KELAS: ${selectedClassName}</h3>` : ''}
</div>
<table>
  <thead>
    <tr>
      <th style="width:40px">NO</th>
      <th style="width:120px">HARI/TANGGAL</th>
      <th style="width:45px">SESI</th>
      <th style="width:70px">RUANG</th>
      <th style="width:40px">JAM</th>
      <th style="width:110px">WAKTU</th>
      <th>MATA PELAJARAN</th>
      <th style="width:110px">PENGAWAS</th>
      <th style="width:70px">STATUS</th>
    </tr>
  </thead>
  <tbody>${tbodyHtml}</tbody>
</table>
<div class="footer">Dicetak: ${new Date().toLocaleDateString('id-ID', { day:'numeric', month:'long', year:'numeric', hour:'2-digit', minute:'2-digit' })}</div>
<div class="sig"><div class="sig-box">
  <p>${school.kabupaten || ''}, ${new Date().toLocaleDateString('id-ID', { day:'numeric', month:'long', year:'numeric' })}</p>
  <p>Kepala Sekolah</p>
  <br/><br/><br/>
  <div style="border-top:1px solid #000;padding-top:3px;font-weight:bold">${school.kepala_sekolah || '(_____________)'}</div>
</div></div>
</div>
<script>
window.onload = function() {
  var body = document.body;
  var content = document.getElementById('content');
  var pageH = 1122;
  var contentH = content.scrollHeight;
  if (contentH > 0 && contentH < pageH * 1.5) {
    var scale = Math.min(1, (pageH - 20) / contentH);
    if (scale < 1) {
      content.style.transform = 'scale(' + scale + ')';
      content.style.transformOrigin = 'top left';
      content.style.width = (100 / scale) + '%';
    }
  }
  window.print();
};
<\/script>
</body></html>`;

    printWindow.document.write(html);
    printWindow.document.close();
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-purple-50 to-gray-100 p-6">
      <div className="max-w-7xl mx-auto">
        <PageHeader
          title="📋 Jadwal Ujian"
          description="Kelola jadwal ujian sekolah dengan mudah dan terstruktur"
          actions={
            <>
              <Button variant="outline" onClick={printToPDF} className="shadow-sm hover:shadow-md transition-all border-2">
                <Printer className="w-4 h-4 mr-2" />Cetak PDF
              </Button>
              {canDelete && (
                <Button variant="destructive" onClick={() => setClearAllDialogOpen(true)} disabled={schedules.length === 0}>
                  <Trash className="w-4 h-4 mr-2" />Kosongkan Jadwal
                </Button>
              )}
              {canCreate && (
                <Button onClick={openAdd} className="bg-gradient-to-r from-purple-600 to-purple-700 hover:from-purple-700 hover:to-purple-800 shadow-md">
                  <Plus className="w-4 h-4 mr-2" />Tambah Jadwal
                </Button>
              )}
            </>
          }
        />

        <div className="bg-white rounded-2xl border-2 shadow p-4 mb-4 flex flex-wrap items-center gap-3">
          <Label className="text-sm font-semibold text-gray-700 whitespace-nowrap">Filter Ujian:</Label>
          <Select value={filterNamaUjian || 'semua'} onValueChange={(v) => setFilterNamaUjian(v === 'semua' ? '' : v)}>
            <SelectTrigger className="max-w-xs">
              <SelectValue placeholder="-- Tampilkan semua --" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="semua">Semua Ujian</SelectItem>
              {examNames.map((e) => (
                <SelectItem key={e.id} value={e.nama_ujian}>{e.nama_ujian}</SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Label className="text-sm font-semibold text-gray-700 whitespace-nowrap ml-2">{classWord}:</Label>
          <Select value={filterKelas || 'semua'} onValueChange={(v) => setFilterKelas(v === 'semua' ? '' : v)}>
            <SelectTrigger className="max-w-[180px]">
              <SelectValue placeholder="Semua Kelas" />
            </SelectTrigger>
            <SelectContent className="max-h-64">
              <SelectItem value="semua">Semua {classWord}</SelectItem>
              {classes.map((c) => (
                <SelectItem key={c.id} value={c.id}>{c.nama_kelas}</SelectItem>
              ))}
            </SelectContent>
          </Select>

          {(filterNamaUjian || filterKelas) && (
            <button onClick={() => { setFilterNamaUjian(''); setFilterKelas(''); }} className="text-xs text-gray-400 hover:text-red-500 underline ml-1">Reset</button>
          )}
          <span className="ml-auto text-xs text-gray-400">{allItems.length} jadwal ditemukan</span>
        </div>

        <div className="text-center mb-4">
          <p className="text-xl font-extrabold uppercase tracking-wide text-gray-800 underline">
            {filterNamaUjian || allItems[0]?.nama_ujian || 'JADWAL UJIAN SEKOLAH'}
          </p>
          {schoolProfile?.tahun_ajaran && (
            <p className="text-lg font-bold uppercase text-gray-700">TAHUN {schoolProfile.tahun_ajaran}</p>
          )}
        </div>

        <ExamScheduleTable
          items={allItems}
          classes={classes}
          canEdit={canEdit}
          canDelete={canDelete}
          onEdit={openEdit}
          onDelete={handleDelete}
          onDetail={(item) => navigate(`/ExamSchedule/Detail?id=${item.id}`)}
        />
      </div>

      <ExamScheduleFormDialog
        open={isOpen}
        onClose={closeForm}
        editingItem={editingItem}
        examNames={examNames}
        classes={classes}
        subjects={subjects}
        schedules={schedules}
        teachers={teachers}
        classWord={classWord}
        isAdmin={isAdmin}
        isProcessing={isProcessing}
        onSave={handleSave}
      />

      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>🗑️ Hapus Jadwal Ujian?</AlertDialogTitle>
            <AlertDialogDescription>Anda yakin ingin menghapus jadwal ini? Tindakan tidak dapat dibatalkan.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Batal</AlertDialogCancel>
            <AlertDialogAction onClick={handleDeleteConfirm} className="bg-red-600 hover:bg-red-700" disabled={isProcessing}>Hapus</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog open={clearAllDialogOpen} onOpenChange={setClearAllDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>⚠️ Kosongkan Semua Jadwal?</AlertDialogTitle>
            <AlertDialogDescription>Anda yakin ingin menghapus SEMUA jadwal ujian? Tindakan ini tidak dapat dibatalkan dan akan menghapus {schedules.length} jadwal.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Batal</AlertDialogCancel>
            <AlertDialogAction onClick={handleClearAll} className="bg-red-600 hover:bg-red-700" disabled={isProcessing}>Ya, Hapus Semua</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <LoadingOverlay {...loadingState} />
    </div>
  );
}