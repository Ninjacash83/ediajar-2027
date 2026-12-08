import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { Loader2, PenLine } from 'lucide-react';
import { toast } from 'react-hot-toast';
import UploadSizeHint from '@/components/ui/UploadSizeHint';

export default function TeacherSignatureUpload({ teacher, onSaved }) {
  const [uploading, setUploading] = useState(false);
  if (!teacher) return null;

  const handleFile = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    const { file_url } = await base44.integrations.Core.UploadPublicFile({ file });
    await base44.entities.Teacher.update(teacher.id, { ttd_url: file_url });
    toast.success('Tanda tangan guru tersimpan');
    setUploading(false);
    onSaved?.();
  };

  return (
    <div className="flex flex-wrap items-center gap-3 text-sm">
      <span className="text-gray-600">Tanda tangan {teacher.nama}:</span>
      {teacher.ttd_url ? (
        <img src={teacher.ttd_url} alt="TTD" className="h-10 border rounded bg-white" />
      ) : (
        <span className="text-gray-400">belum ada</span>
      )}
      <label className="cursor-pointer">
        <span className="inline-flex items-center gap-1 px-3 py-1.5 border rounded-md bg-white hover:bg-gray-50 text-xs">
          {uploading ? <Loader2 className="w-3 h-3 animate-spin" /> : <PenLine className="w-3 h-3" />}
          {teacher.ttd_url ? 'Ganti' : 'Unggah'}
        </span>
        <input type="file" accept="image/*" className="hidden" onChange={handleFile} disabled={uploading} />
      </label>
      <UploadSizeHint guide="signature" className="w-full" />
    </div>
  );
}