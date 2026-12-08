import React, { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { QRCodeSVG } from 'qrcode.react';
import { toast } from 'sonner';
import {
  X, LogOut, IdCard, School, CalendarDays, Camera, PencilLine, CreditCard, Home,
  Mail, Phone, MapPin, Cake, Users, Loader2,
} from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { getDirectImageUrl } from '@/lib/utils';
import UploadSizeHint from '@/components/ui/UploadSizeHint';
import ProfileEditSheet from './ProfileEditSheet';

export default function ProfileSheet({
  open, onClose, identity, studentData, kelasNama, studentWord, tahunAjaran, onLogout, onRefresh,
}) {
  const fileRef = useRef(null);
  const [uploading, setUploading] = useState(false);
  const [editOpen, setEditOpen] = useState(false);

  if (!open) return null;

  const qrValue = studentData
    ? `STUDENT:${studentData.id}:${studentData.nis || ''}:${studentData.nisn || ''}`
    : identity?.id || '';

  const inisial = identity?.name?.charAt(0).toUpperCase() || 'S';

  const handlePhoto = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) { toast.error('File harus berupa gambar'); return; }
    setUploading(true);
    try {
      const { file_url } = await base44.integrations.Core.UploadFile({ file });
      await base44.entities.Student.update(studentData.id, { foto_url: file_url });
      toast.success('Foto profil diperbarui');
      onRefresh?.();
    } catch {
      toast.error('Gagal mengunggah foto');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  return (
    <div className="fixed inset-0 z-[70] flex flex-col bg-slate-50">
      <div className="flex flex-shrink-0 items-center gap-3 bg-gradient-to-r from-violet-600 via-blue-600 to-cyan-500 px-4 py-3">
        <button onClick={onClose} className="flex h-9 w-9 items-center justify-center rounded-full bg-white/20 text-white" aria-label="Kembali ke beranda">
          <X className="h-4 w-4" />
        </button>
        <p className="text-base font-extrabold text-white">Profil {studentWord}</p>
      </div>

      <div className="flex-1 overflow-y-auto px-4 py-4">
        <div className="mx-auto max-w-md space-y-4 pb-32">
          {/* Kartu identitas + foto */}
          <div className="overflow-hidden rounded-3xl bg-gradient-to-br from-indigo-600 via-violet-600 to-fuchsia-600 p-4 text-white shadow-lg">
            <div className="flex items-center gap-3">
              <div className="relative">
                <div className="h-20 w-20 overflow-hidden rounded-2xl bg-white/25 ring-2 ring-white/50">
                  {studentData?.foto_url ? (
                    <img src={getDirectImageUrl(studentData.foto_url)} alt={identity?.name || ''} className="h-full w-full object-cover" />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-2xl font-extrabold">{inisial}</div>
                  )}
                </div>
                <button
                  onClick={() => fileRef.current?.click()}
                  disabled={uploading || !studentData}
                  className="absolute -bottom-2 -right-2 flex h-8 w-8 items-center justify-center rounded-full bg-amber-400 text-amber-950 shadow-md ring-2 ring-white"
                  aria-label="Unggah foto"
                >
                  {uploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Camera className="h-4 w-4" />}
                </button>
                <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handlePhoto} />
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-base font-extrabold leading-tight">{identity?.name}</p>
                <p className="text-xs font-semibold text-violet-100">{kelasNama || studentWord}</p>
                <p className="mt-1 text-[11px] text-violet-200">NIS {studentData?.nis || '-'} · NISN {studentData?.nisn || '-'}</p>
              </div>
            </div>
            <div className="mt-3">
              <UploadSizeHint text="Foto maks 2 MB (JPG/PNG), rasio potret 3×4 agar tampil tepat di kartu ujian." />
            </div>
          </div>

          {/* Aksi cepat */}
          <div className="grid grid-cols-3 gap-2">
            <button
              onClick={() => setEditOpen(true)}
              className="flex flex-col items-center gap-1.5 rounded-2xl bg-gradient-to-br from-blue-500 to-indigo-600 px-2 py-3 text-white shadow-md transition active:scale-95"
            >
              <PencilLine className="h-5 w-5" />
              <span className="text-[11px] font-bold">Edit Data</span>
            </button>
            <Link
              to="/StudentExamCard"
              className="flex flex-col items-center gap-1.5 rounded-2xl bg-gradient-to-br from-amber-400 to-orange-500 px-2 py-3 text-white shadow-md transition active:scale-95"
            >
              <CreditCard className="h-5 w-5" />
              <span className="text-[11px] font-bold">Kartu Ujian</span>
            </Link>
            <button
              onClick={onClose}
              className="flex flex-col items-center gap-1.5 rounded-2xl bg-gradient-to-br from-emerald-500 to-green-600 px-2 py-3 text-white shadow-md transition active:scale-95"
            >
              <Home className="h-5 w-5" />
              <span className="text-[11px] font-bold">Beranda</span>
            </button>
          </div>

          {/* Ringkasan data */}
          <div className="space-y-1 rounded-2xl bg-white p-4 shadow-sm ring-1 ring-black/[0.04]">
            <Row icon={IdCard} label="NIK" value={studentData?.nik || '-'} />
            <Row icon={IdCard} label="No. KK" value={studentData?.no_kk || '-'} />
            <Row icon={Cake} label="Tempat / tgl lahir" value={[studentData?.tempat_lahir, studentData?.tanggal_lahir].filter(Boolean).join(', ') || '-'} />
            <Row icon={Users} label="Jenis kelamin" value={studentData?.jenis_kelamin || '-'} />
            <Row icon={School} label="Kelas" value={kelasNama || '-'} />
            <Row icon={CalendarDays} label="Tahun ajaran" value={tahunAjaran || '-'} />
            <Row icon={Mail} label="Email" value={studentData?.email || '-'} />
            <Row icon={Phone} label="HP / WhatsApp" value={studentData?.nomor_hp || studentData?.no_telepon || '-'} />
            <Row icon={MapPin} label="Alamat" value={studentData?.alamat || '-'} />
          </div>

          <div className="rounded-2xl bg-white p-4 text-center shadow-sm ring-1 ring-black/[0.04]">
            <div className="mx-auto flex max-w-[220px] items-center justify-center rounded-xl bg-slate-50 p-3">
              <QRCodeSVG value={qrValue} size={180} level="H" includeMargin={false} />
            </div>
            <p className="mt-2 text-[11px] text-slate-500">Tunjukkan QR ini saat absensi</p>
          </div>

          <button
            onClick={onLogout}
            className="flex w-full items-center justify-center gap-2 rounded-2xl bg-rose-50 py-3 text-sm font-bold text-rose-600 transition active:scale-[0.99]"
          >
            <LogOut className="h-4 w-4" />
            Keluar akun
          </button>
        </div>
      </div>

      <ProfileEditSheet
        open={editOpen}
        onClose={() => setEditOpen(false)}
        studentData={studentData}
        onSaved={onRefresh}
      />
    </div>
  );
}

function Row({ icon: Icon, label, value }) {
  return (
    <div className="flex items-start justify-between gap-3 border-b border-slate-100 py-1.5 last:border-0">
      <span className="flex items-center gap-2 text-[11px] font-medium text-slate-500">
        <Icon className="h-3.5 w-3.5" />
        {label}
      </span>
      <span className="max-w-[55%] break-words text-right text-xs font-bold text-slate-700">{value}</span>
    </div>
  );
}