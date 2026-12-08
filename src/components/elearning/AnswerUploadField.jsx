import React, { useRef, useState } from 'react';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Upload, Loader2, X, Paperclip, Image as ImageIcon, FileText } from 'lucide-react';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';

const MAX_MB = 10;

const FILE_TYPES = [
  {
    key: 'gambar',
    label: 'Gambar',
    icon: ImageIcon,
    ext: ['jpg', 'jpeg', 'png', 'webp'],
    accept: '.jpg,.jpeg,.png,.webp',
    multiple: true,
    hint: 'JPG, PNG, atau WEBP · bisa pilih lebih dari 1 gambar (maks. 10 MB per file, disarankan lebar 1600 px).',
  },
  {
    key: 'pdf',
    label: 'PDF',
    icon: FileText,
    ext: ['pdf'],
    accept: '.pdf',
    multiple: false,
    hint: 'File PDF (maks. 10 MB).',
  },
  {
    key: 'dokumen',
    label: 'Word',
    icon: FileText,
    ext: ['doc', 'docx'],
    accept: '.doc,.docx',
    multiple: false,
    hint: 'File DOC atau DOCX (maks. 10 MB).',
  },
];

const isImageName = (name) => /\.(jpe?g|png|webp)$/i.test(name || '');

export default function AnswerUploadField({ files = [], onChange }) {
  const inputRef = useRef(null);
  const [fileType, setFileType] = useState('gambar');
  const [uploading, setUploading] = useState(false);
  const active = FILE_TYPES.find(t => t.key === fileType) || FILE_TYPES[0];

  const handleFiles = async (e) => {
    const picked = Array.from(e.target.files || []);
    e.target.value = '';
    if (!picked.length) return;

    const candidates = active.multiple ? picked : picked.slice(0, 1);
    const valid = [];
    for (const file of candidates) {
      const ext = file.name.split('.').pop()?.toLowerCase();
      if (!active.ext.includes(ext)) {
        toast.error(`Jenis file harus ${active.label} (${active.ext.join(', ')})`);
        continue;
      }
      if (file.size > MAX_MB * 1024 * 1024) {
        toast.error(`${file.name} melebihi ${MAX_MB} MB`);
        continue;
      }
      valid.push(file);
    }
    if (!valid.length) return;

    setUploading(true);
    try {
      const uploaded = [];
      for (const file of valid) {
        const result = await base44.integrations.Core.UploadFile({ file });
        uploaded.push({ url: result.file_url, name: file.name });
      }
      onChange([...files, ...uploaded]);
      toast.success(uploaded.length > 1 ? `${uploaded.length} file berhasil diunggah` : 'File jawaban berhasil diunggah');
    } catch {
      toast.error('Gagal mengunggah file, silakan coba lagi');
    } finally {
      setUploading(false);
    }
  };

  const removeAt = (index) => onChange(files.filter((_, i) => i !== index));

  return (
    <div>
      <Label>Upload File Jawaban</Label>

      <div className="mt-1 flex flex-wrap gap-2">
        {FILE_TYPES.map(type => (
          <button
            key={type.key}
            type="button"
            onClick={() => setFileType(type.key)}
            className={cn(
              "flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors",
              fileType === type.key
                ? "border-blue-600 bg-blue-50 text-blue-700"
                : "border-gray-200 bg-white text-gray-600 hover:border-gray-300"
            )}
          >
            <type.icon className="w-3.5 h-3.5" />
            {type.label}
          </button>
        ))}
      </div>

      <input
        ref={inputRef}
        type="file"
        accept={active.accept}
        multiple={active.multiple}
        onChange={handleFiles}
        className="hidden"
      />
      <Button
        type="button"
        variant="outline"
        onClick={() => inputRef.current?.click()}
        disabled={uploading}
        className="mt-2 w-full justify-start"
      >
        {uploading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Upload className="w-4 h-4 mr-2" />}
        {uploading
          ? 'Mengunggah...'
          : active.multiple
            ? 'Pilih Gambar (bisa lebih dari 1)'
            : `Pilih File ${active.label}`}
      </Button>
      <p className="text-xs text-gray-400 mt-1">{active.hint}</p>

      {files.length > 0 && (
        <div className="mt-2 space-y-2">
          {files.map((file, index) => (
            <div key={(file.url || '') + index} className="flex items-center gap-2 rounded-lg border border-green-200 bg-green-50 p-2">
              {isImageName(file.name) ? (
                <a href={file.url} target="_blank" rel="noreferrer" className="flex-shrink-0">
                  <img src={file.url} alt={file.name} className="w-10 h-10 rounded-md object-cover border border-green-200" />
                </a>
              ) : (
                <Paperclip className="w-4 h-4 text-green-600 flex-shrink-0" />
              )}
              <a href={file.url} target="_blank" rel="noreferrer" className="flex-1 truncate text-sm text-green-800 underline">
                {file.name || 'File jawaban'}
              </a>
              <button
                type="button"
                onClick={() => removeAt(index)}
                title="Hapus file"
                className="text-gray-400 transition-colors hover:text-red-600"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}