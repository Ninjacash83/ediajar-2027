import React from 'react';
import { Input } from '@/components/ui/input';
import { hariOf } from '@/lib/supervisi/format';

const selectCls = 'flex h-9 w-full rounded-md border border-input bg-background px-3 text-sm disabled:opacity-60';

function Field({ label, children }) {
  return (
    <div className="space-y-1">
      <label className="text-xs font-semibold text-gray-600">{label}</label>
      {children}
    </div>
  );
}

export default function IdentityStep({ cfg, rec, set, data, disabled, studentCount }) {
  const isSup = cfg.type === 'supervision';
  const tField = isSup ? 'teacher_id' : 'observed_teacher_id';
  const teacherOptions = (data.teachers || []).filter((t) => t.status_aktif !== false);
  const selectedClass = data.classes.find((c) => c.id === rec.class_id);

  const onClass = (id) => {
    set({ class_id: id });
    const c = data.classes.find((x) => x.id === id);
    if (c?.jurusan && !rec.konsentrasi_keahlian) set({ class_id: id, konsentrasi_keahlian: c.jurusan });
  };

  const Teachers = ({ field, lock }) => (
    <select className={selectCls} disabled={disabled || lock} value={rec[field] || ''} onChange={(e) => set({ [field]: e.target.value })}>
      <option value="">— Pilih guru —</option>
      {teacherOptions.map((t) => <option key={t.id} value={t.id}>{t.nama}</option>)}
    </select>
  );

  return (
    <div className="space-y-5">
      <h3 className="font-bold text-gray-800">{cfg.identityTitle}</h3>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Field label={isSup ? 'Nama Guru' : 'Nama Guru yang Diobservasi'}><Teachers field={tField} /></Field>
        {isSup ? (
          <Field label="NIP/NUPTK/NIK"><Input readOnly value={data.teacherNip(rec.teacher_id)} placeholder="Otomatis dari data guru" /></Field>
        ) : (
          <Field label="Nama Guru Sejawat/Observer"><Teachers field="observer_teacher_id" lock={!data.isAdmin} /></Field>
        )}
        <Field label="Mata Pelajaran">
          <select className={selectCls} disabled={disabled} value={rec.subject_id || ''} onChange={(e) => set({ subject_id: e.target.value })}>
            <option value="">— Pilih mata pelajaran —</option>
            {data.subjects.map((s) => <option key={s.id} value={s.id}>{s.nama_mapel}</option>)}
          </select>
        </Field>
        <Field label="Konsentrasi Keahlian">
          <Input disabled={disabled} value={rec.konsentrasi_keahlian || ''} onChange={(e) => set({ konsentrasi_keahlian: e.target.value })} placeholder="Mis. Kimia Industri" />
        </Field>
        <Field label="Kelas">
          <select className={selectCls} disabled={disabled} value={rec.class_id || ''} onChange={(e) => onClass(e.target.value)}>
            <option value="">— Pilih kelas —</option>
            {data.classes.map((c) => <option key={c.id} value={c.id}>{c.nama_kelas}</option>)}
          </select>
        </Field>
        <Field label="Semester">
          <select className={selectCls} disabled={disabled} value={rec.semester || ''} onChange={(e) => set({ semester: e.target.value })}>
            <option value="">— Pilih semester —</option>
            <option value="Ganjil">Ganjil</option>
            <option value="Genap">Genap</option>
          </select>
        </Field>
        <Field label={isSup ? 'Hari/Tanggal Supervisi' : 'Hari/Tanggal Observasi'}>
          <div className="flex gap-2 items-center">
            <Input type="date" disabled={disabled} value={rec.tanggal || ''} onChange={(e) => set({ tanggal: e.target.value })} />
            <span className="text-sm text-gray-600 whitespace-nowrap">{hariOf(rec.tanggal)}</span>
          </div>
        </Field>
        <Field label="Jam Pelajaran">
          <Input disabled={disabled} value={rec.jam_pelajaran || ''} onChange={(e) => set({ jam_pelajaran: e.target.value })} placeholder="Mis. 3–4 (09.00–10.30)" />
        </Field>
        <Field label={isSup ? 'Materi Pembelajaran' : 'Materi/Topik Pembelajaran'}>
          <Input disabled={disabled} value={rec.materi || ''} onChange={(e) => set({ materi: e.target.value })} />
        </Field>
        {isSup ? (
          <Field label="Nama Supervisor"><Input readOnly value={data.school?.kepala_sekolah || rec.supervisor_name || ''} placeholder="Otomatis dari Profil Sekolah" /></Field>
        ) : (
          <>
            <Field label="Model/Metode Pembelajaran">
              <Input disabled={disabled} value={rec.model_metode || ''} onChange={(e) => set({ model_metode: e.target.value })} />
            </Field>
            <Field label="Jumlah Peserta Didik (dari data Siswa kelas)">
              <Input readOnly value={rec.class_id ? (studentCount ?? '...') : ''} placeholder="Pilih kelas" />
            </Field>
          </>
        )}
        <Field label="Tahun Pelajaran"><Input readOnly value={rec.tahun_ajaran || '2026/2027'} /></Field>
      </div>
      {selectedClass && <p className="text-xs text-gray-500">Kelas terpilih: {selectedClass.nama_kelas}</p>}

      <div className="pt-2">
        <h3 className="font-bold text-gray-800 mb-1">{cfg.petunjukTitle}</h3>
        <p className="text-sm text-gray-600 mb-2">{cfg.petunjukText}</p>
        <div className="border rounded-lg overflow-hidden text-sm">
          {cfg.criteria.map((c) => (
            <div key={c.skor} className="flex gap-3 px-3 py-2 border-b last:border-b-0">
              <span className="font-bold w-5 text-center">{c.skor}</span>
              <span>{c.text}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}